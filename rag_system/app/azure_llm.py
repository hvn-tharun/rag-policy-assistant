"""Azure OpenAI client wrapper."""

import os
import time
from openai import AzureOpenAI, APIError, APITimeoutError, RateLimitError
from dotenv import load_dotenv

from app.logger import setup_logger


class AzureLLM:
    """Azure OpenAI client for text generation."""

    def __init__(
        self,
        temperature: float,
        max_tokens: int,
        timeout: int = 30,
        max_retries: int = 3
    ) -> None:
        """Initialize Azure OpenAI client.
        
        Args:
            temperature: Sampling temperature
            max_tokens: Maximum tokens in response
            timeout: Request timeout in seconds
            max_retries: Maximum retry attempts
        """
        self.logger = setup_logger(__name__)
        
        # Load environment variables
        load_dotenv()
        
        # Get Azure credentials from environment
        api_key = os.getenv("AZURE_OPENAI_API_KEY")
        endpoint = os.getenv("AZURE_OPENAI_ENDPOINT")
        api_version = os.getenv("AZURE_OPENAI_API_VERSION")
        self.deployment_name = os.getenv("AZURE_OPENAI_DEPLOYMENT_NAME")
        
        # Validate credentials
        if not all([api_key, endpoint, api_version, self.deployment_name]):
            error_msg = (
                "Missing Azure OpenAI credentials. "
                "Ensure AZURE_OPENAI_API_KEY, AZURE_OPENAI_ENDPOINT, "
                "AZURE_OPENAI_API_VERSION, and AZURE_OPENAI_DEPLOYMENT_NAME "
                "are set in .env file"
            )
            self.logger.error(error_msg)
            raise ValueError(error_msg)
        
        # Initialize client
        try:
            self.client = AzureOpenAI(
                api_key=api_key,
                api_version=api_version,
                azure_endpoint=endpoint,
                timeout=timeout
            )
            self.logger.info("Azure OpenAI client initialized successfully")
        except Exception as e:
            self.logger.error(f"Failed to initialize Azure OpenAI client: {e}")
            raise
        
        self.temperature = temperature
        self.max_tokens = max_tokens
        self.max_retries = max_retries

    def generate(self, prompt: str) -> str:
        """Generate text using Azure OpenAI with retry logic.
        
        Args:
            prompt: Input prompt
            
        Returns:
            Generated text
        """
        last_error = None
        
        for attempt in range(self.max_retries):
            try:
                self.logger.debug(f"Generating response (attempt {attempt + 1}/{self.max_retries})")
                
                response = self.client.chat.completions.create(
                    model=self.deployment_name,
                    messages=[
                        {"role": "user", "content": prompt}
                    ],
                    temperature=self.temperature,
                    max_tokens=self.max_tokens
                )
                
                answer = response.choices[0].message.content.strip()
                self.logger.debug(f"Generated response of length {len(answer)}")
                return answer
                
            except RateLimitError as e:
                last_error = e
                wait_time = 2 ** attempt  # Exponential backoff
                self.logger.warning(f"Rate limit hit, waiting {wait_time}s before retry")
                time.sleep(wait_time)
                
            except APITimeoutError as e:
                last_error = e
                self.logger.warning(f"Request timeout on attempt {attempt + 1}")
                
            except APIError as e:
                last_error = e
                self.logger.error(f"API error on attempt {attempt + 1}: {e}")
                
            except Exception as e:
                last_error = e
                self.logger.error(f"Unexpected error on attempt {attempt + 1}: {e}")
                break  # Don't retry on unexpected errors
        
        # All retries failed
        error_msg = f"Failed to generate response after {self.max_retries} attempts: {last_error}"
        self.logger.error(error_msg)
        raise Exception(error_msg)

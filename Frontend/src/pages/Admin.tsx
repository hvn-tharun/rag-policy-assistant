import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';

export const Admin = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Panel</h1>
        <p className="text-gray-600">System administration and management</p>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Admin Features
        </h2>
        <div className="space-y-4">
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">User Management</h3>
            <p className="text-sm text-gray-600">
              Manage user accounts and permissions
            </p>
            <Badge variant="warning" size="sm">
              Coming Soon
            </Badge>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">System Logs</h3>
            <p className="text-sm text-gray-600">
              View and analyze system logs
            </p>
            <Badge variant="warning" size="sm">
              Coming Soon
            </Badge>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-medium text-gray-900 mb-2">Configuration</h3>
            <p className="text-sm text-gray-600">
              Manage system configuration and settings
            </p>
            <Badge variant="warning" size="sm">
              Coming Soon
            </Badge>
          </div>
        </div>
      </Card>
    </div>
  );
};

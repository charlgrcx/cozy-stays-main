import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  FileText,
  Search,
  User,
  Settings,
  Calendar,
  Image,
  Shield,
} from 'lucide-react';
import type { AuditLog } from '@/types';

// Mock audit logs (in real app, fetched from API)
const mockAuditLogs: AuditLog[] = [
  {
    _id: '1',
    userId: 'admin-1',
    userEmail: 'admin@thehaven.com',
    action: 'UPDATE',
    targetCollection: 'Room',
    targetId: 'room-1',
    ip: '192.168.1.100',
    createdAt: '2026-02-03T14:30:00Z',
  },
  {
    _id: '2',
    userId: 'admin-1',
    userEmail: 'admin@thehaven.com',
    action: 'APPROVE_BOOKING',
    targetCollection: 'BookingRequest',
    targetId: 'booking-123',
    ip: '192.168.1.100',
    createdAt: '2026-02-03T12:15:00Z',
  },
  {
    _id: '3',
    userId: 'staff-1',
    userEmail: 'staff@thehaven.com',
    action: 'UPLOAD',
    targetCollection: 'RoomImage',
    targetId: 'img-456',
    ip: '192.168.1.105',
    createdAt: '2026-02-02T16:45:00Z',
  },
  {
    _id: '4',
    userId: 'admin-1',
    userEmail: 'admin@thehaven.com',
    action: 'CREATE',
    targetCollection: 'BlockedDate',
    targetId: 'blocked-789',
    ip: '192.168.1.100',
    createdAt: '2026-02-02T10:00:00Z',
  },
  {
    _id: '5',
    userId: 'admin-1',
    userEmail: 'admin@thehaven.com',
    action: 'CREATE_USER',
    targetCollection: 'User',
    targetId: 'user-999',
    ip: '192.168.1.100',
    createdAt: '2026-02-01T09:30:00Z',
  },
];

const actionIcons: Record<string, React.ElementType> = {
  UPDATE: Settings,
  CREATE: Calendar,
  DELETE: Calendar,
  APPROVE_BOOKING: Calendar,
  REJECT_BOOKING: Calendar,
  UPLOAD: Image,
  CREATE_USER: Shield,
};

const actionLabels: Record<string, string> = {
  UPDATE: 'Updated',
  CREATE: 'Created',
  DELETE: 'Deleted',
  APPROVE_BOOKING: 'Approved Booking',
  REJECT_BOOKING: 'Rejected Booking',
  UPLOAD: 'Uploaded',
  CREATE_USER: 'Created User',
};

export default function AdminAuditLogsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const logs = mockAuditLogs;

  const filteredLogs = logs.filter(
    (log) =>
      log.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.targetCollection.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-semibold">Audit Logs</h1>
        <p className="text-muted-foreground mt-1">
          Track all administrative actions ({logs.length} entries)
        </p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by user, action, or collection..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Logs List */}
      <div className="space-y-4">
        {filteredLogs.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">No Logs Found</h3>
              <p className="text-muted-foreground">
                {searchQuery
                  ? 'No logs match your search criteria'
                  : 'No administrative actions recorded yet'}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredLogs.map((log) => {
            const Icon = actionIcons[log.action] || FileText;
            const label = actionLabels[log.action] || log.action;

            return (
              <Card key={log._id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
                      <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <Badge variant="outline">{label}</Badge>
                        <Badge variant="secondary">{log.targetCollection}</Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          {log.userEmail || 'Unknown'}
                        </span>
                        <span>IP: {log.ip}</span>
                        {log.targetId && (
                          <span className="truncate max-w-[200px]">
                            ID: {log.targetId}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right text-sm text-muted-foreground flex-shrink-0">
                      <p>{format(parseISO(log.createdAt), 'MMM d, yyyy')}</p>
                      <p>{format(parseISO(log.createdAt), 'h:mm a')}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

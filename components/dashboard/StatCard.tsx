import { ReactNode } from 'react';
import { Card, Text } from 'react-native-paper';

export type StatCardProps = {
  title: string;
  value: string | number;
  helper?: string;
  icon?: ReactNode;
};

export function StatCard({ title, value, helper, icon }: StatCardProps) {
  return (
    <Card style={{ flex: 1 }}>
      <Card.Content>
        <Text variant="labelMedium" style={{ color: '#64748b' }}>
          {title}
        </Text>
        <Text variant="headlineSmall" style={{ marginTop: 6 }}>
          {value}
        </Text>
        {helper ? (
          <Text variant="bodySmall" style={{ marginTop: 4, color: '#94a3b8' }}>
            {helper}
          </Text>
        ) : null}
        {icon ? <>{icon}</> : null}
      </Card.Content>
    </Card>
  );
}

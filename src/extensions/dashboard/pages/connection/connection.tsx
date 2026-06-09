import type { FC } from 'react';
import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Loader,
  Page,
  Text,
  WixDesignSystemProvider,
} from '@wix/design-system';
import '@wix/design-system/styles.global.css';
import { httpClient } from '@wix/essentials';

type ConnectionStatus = {
  status: 'connected' | 'disconnected';
  accountName?: string;
  portalId?: string;
  connectedAt?: string;
};

const ConnectionPage: FC = () => {
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [connection, setConnection] = useState<ConnectionStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const baseApiUrl = new URL(import.meta.url).origin;

  const loadStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await httpClient.fetchWithAuth(`${baseApiUrl}/api/auth/hubspot/status`);
      if (!res.ok) throw new Error('Failed to load connection status');
      const data = await res.json() as ConnectionStatus;
      setConnection(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [baseApiUrl]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    try {
      const res = await httpClient.fetchWithAuth(`${baseApiUrl}/api/auth/hubspot/start`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to start OAuth');
      const data = await res.json() as { authorizeUrl: string };
      window.location.href = data.authorizeUrl;
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    setConnecting(true);
    setError(null);
    try {
      const res = await httpClient.fetchWithAuth(`${baseApiUrl}/api/auth/hubspot/disconnect`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to disconnect');
      await loadStatus();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setConnecting(false);
    }
  };

  const isConnected = connection?.status === 'connected';

  return (
    <WixDesignSystemProvider>
      <Page>
        <Page.Header
          title="HubSpot Connection"
          subtitle="Connect your Wix site to HubSpot for bi-directional contact sync"
        />
        <Page.Content>
          {loading ? (
            <Box align="center" padding="SP4">
              <Loader size="medium" />
            </Box>
          ) : (
            <Box direction="vertical" gap="SP3">
              <Box gap="SP2" verticalAlign="middle">
                <Text>Status:</Text>
                <Badge skin={isConnected ? 'success' : 'neutral'}>
                  {isConnected ? 'Connected' : 'Disconnected'}
                </Badge>
              </Box>
              {isConnected && connection?.accountName && (
                <Text>Account: {connection.accountName}</Text>
              )}
              {isConnected && connection?.portalId && (
                <Text>Portal ID: {connection.portalId}</Text>
              )}
              {error && <Text skin="error">{error}</Text>}
              <Box gap="SP2">
                {!isConnected ? (
                  <Button onClick={handleConnect} disabled={connecting}>
                    {connecting ? 'Connecting...' : 'Connect to HubSpot'}
                  </Button>
                ) : (
                  <Button onClick={handleDisconnect} disabled={connecting} skin="destructive">
                    {connecting ? 'Disconnecting...' : 'Disconnect'}
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default ConnectionPage;

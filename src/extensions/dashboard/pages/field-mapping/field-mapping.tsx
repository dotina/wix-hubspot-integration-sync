import type { FC } from 'react';
import { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dropdown,
  Loader,
  Page,
  Table,
  Text,
  WixDesignSystemProvider,
} from '@wix/design-system';
import '@wix/design-system/styles.global.css';
import { httpClient } from '@wix/essentials';

type FieldOption = { key: string; label: string };
type HubSpotOption = { name: string; label: string };
type MappingRow = {
  wixFieldKey: string;
  wixFieldLabel: string;
  hubspotProperty: string;
  direction: string;
  transform: string;
};

const DIRECTIONS = [
  { id: 'bidirectional', value: 'Bidirectional' },
  { id: 'wix_to_hubspot', value: 'Wix → HubSpot' },
  { id: 'hubspot_to_wix', value: 'HubSpot → Wix' },
];

const TRANSFORMS = [
  { id: 'none', value: 'None' },
  { id: 'trim', value: 'Trim' },
  { id: 'lowercase', value: 'Lowercase' },
];

const FieldMappingPage: FC = () => {
  const baseApiUrl = new URL(import.meta.url).origin;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [connected, setConnected] = useState(false);
  const [wixFields, setWixFields] = useState<FieldOption[]>([]);
  const [hsProperties, setHsProperties] = useState<HubSpotOption[]>([]);
  const [rows, setRows] = useState<MappingRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statusRes, wixRes, hsRes, mapRes] = await Promise.all([
        httpClient.fetchWithAuth(`${baseApiUrl}/api/auth/hubspot/status`),
        httpClient.fetchWithAuth(`${baseApiUrl}/api/metadata/wix-fields`),
        httpClient.fetchWithAuth(`${baseApiUrl}/api/metadata/hubspot-properties`),
        httpClient.fetchWithAuth(`${baseApiUrl}/api/mappings`),
      ]);

      if (statusRes.ok) {
        const status = await statusRes.json() as { status: string };
        setConnected(status.status === 'connected');
      }

      if (wixRes.ok) {
        const data = await wixRes.json() as { fields: FieldOption[] };
        setWixFields(data.fields);
      }

      if (hsRes.ok) {
        const data = await hsRes.json() as { properties: HubSpotOption[] };
        setHsProperties(data.properties);
      }

      if (mapRes.ok) {
        const data = await mapRes.json() as { mappings: MappingRow[] };
        setRows(data.mappings.length ? data.mappings : [{
          wixFieldKey: 'email',
          wixFieldLabel: 'Email',
          hubspotProperty: 'email',
          direction: 'bidirectional',
          transform: 'lowercase',
        }]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, [baseApiUrl]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const updateRow = (index: number, patch: Partial<MappingRow>) => {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    setRows((prev) => [...prev, {
      wixFieldKey: '',
      wixFieldLabel: '',
      hubspotProperty: '',
      direction: 'bidirectional',
      transform: 'none',
    }]);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await httpClient.fetchWithAuth(`${baseApiUrl}/api/mappings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mappings: rows }),
      });
      if (!res.ok) {
        const err = await res.json() as { error?: string };
        throw new Error(err.error ?? 'Save failed');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const wixOptions = wixFields.map((f) => ({ id: f.key, value: f.label }));
  const hsOptions = hsProperties.map((p) => ({ id: p.name, value: p.label }));

  return (
    <WixDesignSystemProvider>
      <Page>
        <Page.Header
          title="Field Mapping"
          subtitle="Configure how Wix contact fields sync to HubSpot properties"
        />
        <Page.Content>
          {loading ? (
            <Loader size="medium" />
          ) : (
            <Box direction="vertical" gap="SP3">
              {!connected && (
                <Text skin="disabled">Connect HubSpot on the Connection page before saving mappings.</Text>
              )}
              {error && <Text skin="error">{error}</Text>}
              <Table
                data={rows.map((row, index) => ({
                  wixField: (
                    <Dropdown
                      options={wixOptions}
                      selectedId={row.wixFieldKey}
                      onSelect={(opt) => updateRow(index, {
                        wixFieldKey: String(opt.id),
                        wixFieldLabel: String(opt.value),
                      })}
                      placeholder="Select Wix field"
                    />
                  ),
                  hubspotProperty: (
                    <Dropdown
                      options={hsOptions}
                      selectedId={row.hubspotProperty}
                      onSelect={(opt) => updateRow(index, { hubspotProperty: String(opt.id) })}
                      placeholder="Select HubSpot property"
                    />
                  ),
                  direction: (
                    <Dropdown
                      options={DIRECTIONS}
                      selectedId={row.direction}
                      onSelect={(opt) => updateRow(index, { direction: String(opt.id) })}
                    />
                  ),
                  transform: (
                    <Dropdown
                      options={TRANSFORMS}
                      selectedId={row.transform}
                      onSelect={(opt) => updateRow(index, { transform: String(opt.id) })}
                    />
                  ),
                }))}
                columns={[
                  { title: 'Wix Field', render: (r) => r.wixField },
                  { title: 'HubSpot Property', render: (r) => r.hubspotProperty },
                  { title: 'Direction', render: (r) => r.direction },
                  { title: 'Transform', render: (r) => r.transform },
                ]}
              />
              <Box gap="SP2">
                <Button onClick={addRow} priority="secondary">Add Row</Button>
                <Button onClick={handleSave} disabled={!connected || saving}>
                  {saving ? 'Saving...' : 'Save Mapping'}
                </Button>
              </Box>
            </Box>
          )}
        </Page.Content>
      </Page>
    </WixDesignSystemProvider>
  );
};

export default FieldMappingPage;

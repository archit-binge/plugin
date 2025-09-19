import React from 'react';
import {
  Box,
  Flex,
  Main,
  Typography,
  Card,
  CardBody,
  CardHeader,
} from '@strapi/design-system';
import { Layouts } from '@strapi/admin/strapi-admin';
import { useIntl } from 'react-intl';

import { getTranslation } from '../utils/getTranslation';

const HomePage = () => {
  const { formatMessage } = useIntl();

  return (
    <Layouts.Root>
      <Layouts.Header
        title="Keyword Management"
        subtitle="Manage keywords for job scraping operations"
      />
      
      <Layouts.Content>
        <Box background="neutral0" hasRadius shadow="filterShadow" padding={6}>
          <Flex direction="column" alignItems="stretch" gap={4}>
            <Card>
              <CardHeader>
                <Typography variant="beta">Keyword Management Plugin</Typography>
              </CardHeader>
              <CardBody>
                <Typography>
                  This plugin provides keyword management functionality for job scraping operations.
                  The server-side implementation includes:
                </Typography>
                <Box paddingTop={2}>
                  <ul>
                    <li>CRUD operations for keywords</li>
                    <li>Category and priority management</li>
                    <li>Usage tracking and statistics</li>
                    <li>Search and filtering capabilities</li>
                    <li>Bulk operations support</li>
                  </ul>
                </Box>
              </CardBody>
            </Card>
            
            <Card>
              <CardHeader>
                <Typography variant="beta">API Endpoints</Typography>
              </CardHeader>
              <CardBody>
                <Typography>Available admin API endpoints:</Typography>
                <Box paddingTop={2}>
                  <ul>
                    <li><code>GET /admin/plugins/keywords</code> - List all keywords</li>
                    <li><code>GET /admin/plugins/keywords/stats</code> - Get statistics</li>
                    <li><code>POST /admin/plugins/keywords</code> - Create keyword</li>
                    <li><code>PUT /admin/plugins/keywords/:id</code> - Update keyword</li>
                    <li><code>DELETE /admin/plugins/keywords/:id</code> - Delete keyword</li>
                    <li><code>POST /admin/plugins/keywords/bulk-delete</code> - Bulk delete</li>
                  </ul>
                </Box>
              </CardBody>
            </Card>

            <Card>
              <CardHeader>
                <Typography variant="beta">Next Steps</Typography>
              </CardHeader>
              <CardBody>
                <Typography>
                  The backend implementation is complete with TypeScript support. 
                  To build a full admin interface, consider adding:
                </Typography>
                <Box paddingTop={2}>
                  <ul>
                    <li>React components for CRUD operations</li>
                    <li>Data fetching hooks</li>
                    <li>Form validation</li>
                    <li>Advanced filtering and search UI</li>
                  </ul>
                </Box>
              </CardBody>
            </Card>
          </Flex>
        </Box>
      </Layouts.Content>
    </Layouts.Root>
  );
};

export { HomePage };

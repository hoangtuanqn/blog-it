import { AGENT_SEARCH } from '@/config/constants';
import { absUrl } from '@/lib/seo';

export const searchEndpointTemplate = () => `${absUrl(AGENT_SEARCH.path)}?q={query}`;

export const agentMetaTags = () => ({
  'agent:endpoint': searchEndpointTemplate(),
  'agent:instructions': AGENT_SEARCH.instructions,
  'agent:method': 'GET',
  'agent:documentation': AGENT_SEARCH.documentation,
});

export const agentFrontMatter = () =>
  [
    '---',
    'agent:',
    `  endpoint: "${searchEndpointTemplate()}"`,
    `  instructions: "${AGENT_SEARCH.instructions}"`,
    '  method: "GET"',
    `  documentation: "${AGENT_SEARCH.documentation}"`,
    '---',
    '',
    '',
  ].join('\n');

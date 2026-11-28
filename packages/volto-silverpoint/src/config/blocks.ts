// VOL-REQ-001, VOL-REQ-008, VOL-REQ-010: the Silverpoint chart block — in the Common group, for every
// content type — and the library's stylesheet and fonts, loaded from the add-on's own configuration.
import type { ConfigType } from '@plone/registry';
import type { BlockConfigBase } from '@plone/types';
import Edit from '../components/Block/Edit';
import View from '../components/Block/View';
import { blockSchema } from '../components/Block/schema';
import icon from '../icons/silverpoint.svg';
import '@silverpoint/grounds/styles.css';
import '@silverpoint/fonts/fonts.css';

export const BLOCK_ID = 'silverpointChart';

// Volto 18's BlocksConfigData has no index signature; Volto 19's has one. Declaring the block works in both.
declare module '@plone/types' {
  interface BlocksConfigData {
    silverpointChart: BlockConfigBase;
  }
}

export default function install(config: ConfigType) {
  config.blocks.blocksConfig[BLOCK_ID] = {
    id: BLOCK_ID,
    title: 'Silverpoint chart',
    icon,
    group: 'common',
    view: View,
    edit: Edit,
    blockSchema,
    restricted: false,
    mostUsed: false,
    sidebarTab: 1,
    // VOL-REQ-010: the block's data is plain JSON; plone.restapi serialises it as it is.
  } as never;
  return config;
}

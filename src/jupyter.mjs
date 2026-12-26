import { extend } from './plots.mjs';

export const activate = context => extend(context, 'jupyter-notebook-renderer');

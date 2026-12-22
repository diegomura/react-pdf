import {
  type Yoga,
  type YogaConfig,
  loadYoga as yogaLoadYoga,
} from 'yoga-layout/load';

let instancePromise: Promise<Yoga>;
let config: YogaConfig;

export const loadYoga = async () => {
  // Yoga WASM binaries must be asynchronously compiled and loaded
  // to prevent Event emitter memory leak warnings, Yoga must be loaded only once
  const instance = await (instancePromise ??= yogaLoadYoga());

  if (!config) {
    config = instance.Config.create();
    config.setPointScaleFactor(0);
  }

  const node = { create: () => instance.Node.createWithConfig(config) };

  return { node };
};

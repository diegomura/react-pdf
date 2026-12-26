import transformUnit from '../utils/units';
import offsetKeyword from '../utils/offsetKeyword';
import { processNoopValue } from './utils';
import { Container, Style, StyleKey } from '../types';

const processObjectPosition = <K extends StyleKey>(
  key: K,
  value: Style[K],
  container: Container,
) => {
  let [xValue, yValue = 'center'] = `${value}`.trim().split(/\s+/);

  // Keywords can specify the vertical axis first. Lengths keep their order.
  if (
    (xValue === 'top' || xValue === 'bottom' || xValue === 'center') &&
    (yValue === 'left' || yValue === 'right' || yValue === 'center')
  ) {
    [xValue, yValue] = [yValue, xValue];
  }

  const objectPositionX = offsetKeyword(transformUnit(container, xValue));
  const objectPositionY = offsetKeyword(transformUnit(container, yValue));

  return { objectPositionX, objectPositionY };
};

const processObjectPositionValue = <K extends StyleKey>(
  key: K,
  value: Style[K],
  container: Container,
) => ({
  [key]: offsetKeyword(transformUnit(container, value)),
});

const handlers = {
  objectPosition: processObjectPosition<'objectPosition'>,
  objectPositionX: processObjectPositionValue<'objectPositionX'>,
  objectPositionY: processObjectPositionValue<'objectPositionY'>,
  objectFit: processNoopValue<'objectFit'>,
};

export default handlers;

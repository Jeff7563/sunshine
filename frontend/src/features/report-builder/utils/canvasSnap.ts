import type { ReportElement } from '../types/schema';

export interface SnapPositionOptions {
  settings: {
    width: number;
    height: number;
  };
  elements: ReportElement[];
  guides?: {
    vertical: number[];
    horizontal: number[];
  };
  gridEnabled: boolean;
  snapToGrid: boolean;
  showGuides: boolean;
  gridSize: number;
  snapThreshold: number;
}

export interface SnappedPosition {
  x: number;
  y: number;
  smartVertical: number[];
  smartHorizontal: number[];
}

export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(max, Math.max(min, value));
};

const snapToTargets = (value: number, targets: number[], threshold: number): number => {
  let closest = value;
  let minDistance = threshold + 1;

  targets.forEach((target) => {
    const distance = Math.abs(value - target);
    if (distance <= threshold && distance < minDistance) {
      minDistance = distance;
      closest = target;
    }
  });

  return closest;
};

export const snapPosition = (
  x: number,
  y: number,
  element: ReportElement,
  movingElementId: string | undefined,
  options: SnapPositionOptions,
): SnappedPosition => {
  const {
    settings,
    elements,
    guides,
    gridEnabled,
    snapToGrid,
    showGuides,
    gridSize,
    snapThreshold,
  } = options;
  const maxX = Math.max(0, settings.width - element.width);
  const maxY = Math.max(0, settings.height - element.height);

  let nextX = clamp(x, 0, maxX);
  let nextY = clamp(y, 0, maxY);
  let smartVertical: number[] = [];
  let smartHorizontal: number[] = [];

  if (gridEnabled && snapToGrid) {
    nextX = Math.round(nextX / gridSize) * gridSize;
    nextY = Math.round(nextY / gridSize) * gridSize;
  }

  if (showGuides && guides) {
    const verticalTargets = [0, settings.width, ...guides.vertical];
    const horizontalTargets = [0, settings.height, ...guides.horizontal];
    nextX = snapToTargets(nextX, verticalTargets, snapThreshold);
    nextY = snapToTargets(nextY, horizontalTargets, snapThreshold);
  }

  if (showGuides) {
    const otherElements = elements.filter((item) => item.id !== movingElementId);
    const verticalTargets: number[] = [];
    const horizontalTargets: number[] = [];

    otherElements.forEach((item) => {
      verticalTargets.push(item.x, item.x + item.width / 2, item.x + item.width);
      horizontalTargets.push(item.y, item.y + item.height / 2, item.y + item.height);
    });

    const xAnchors = [0, element.width / 2, element.width];
    const yAnchors = [0, element.height / 2, element.height];

    let bestXValue: number | undefined;
    let bestXLine: number | undefined;
    let bestXDistance = snapThreshold + 1;
    let bestYValue: number | undefined;
    let bestYLine: number | undefined;
    let bestYDistance = snapThreshold + 1;

    verticalTargets.forEach((target) => {
      xAnchors.forEach((anchor) => {
        const candidate = target - anchor;
        const distance = Math.abs(nextX - candidate);
        if (distance <= snapThreshold && distance < bestXDistance) {
          bestXDistance = distance;
          bestXValue = candidate;
          bestXLine = target;
        }
      });
    });

    horizontalTargets.forEach((target) => {
      yAnchors.forEach((anchor) => {
        const candidate = target - anchor;
        const distance = Math.abs(nextY - candidate);
        if (distance <= snapThreshold && distance < bestYDistance) {
          bestYDistance = distance;
          bestYValue = candidate;
          bestYLine = target;
        }
      });
    });

    if (bestXValue !== undefined && bestXLine !== undefined) {
      nextX = bestXValue;
      smartVertical = [bestXLine];
    }
    if (bestYValue !== undefined && bestYLine !== undefined) {
      nextY = bestYValue;
      smartHorizontal = [bestYLine];
    }
  }

  return {
    x: clamp(nextX, 0, maxX),
    y: clamp(nextY, 0, maxY),
    smartVertical,
    smartHorizontal,
  };
};

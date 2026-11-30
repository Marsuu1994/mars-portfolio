import type {ReactNode} from 'react';
import {DEVICE_COLORS, LAPTOP_SCREEN} from '../constants';

interface LaptopProps {
  /** The lid's width in the composition, in pixels. */
  width: number;
  /** The screen's content, drawn at LAPTOP_SCREEN's size. */
  children: ReactNode;
}

const BEZEL = 0.021;
const NOTCH_WIDTH = 0.13;
const NOTCH_HEIGHT = 0.032;
const BASE_OVERHANG = 0.07;
const BASE_HEIGHT = 0.034;

/** A laptop like a MacBook, with no logo (frame A in the mockup; spike Q7). */
export const Laptop = ({width, children}: LaptopProps) => {
  const bezel = width * BEZEL;
  const screenWidth = width - 2 * bezel;
  const scale = screenWidth / LAPTOP_SCREEN.width;
  const screenHeight = LAPTOP_SCREEN.height * scale;
  return (
    <div style={{width, position: 'relative'}}>
      <div
        style={{
          background: DEVICE_COLORS.bezel,
          borderRadius: width * 0.018,
          padding: `${bezel}px ${bezel}px ${bezel * 1.25}px`,
          boxShadow: `0 0 0 1px ${DEVICE_COLORS.bezelEdge} inset, 0 30px 50px -30px rgba(0, 0, 0, 0.7)`,
        }}
      >
        <div
          style={{
            position: 'relative',
            width: screenWidth,
            height: screenHeight,
            overflow: 'hidden',
          }}
        >
          <div style={{transform: `scale(${scale})`, transformOrigin: '0 0'}}>
            {children}
          </div>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: 0,
              width: screenWidth * NOTCH_WIDTH,
              height: screenHeight * NOTCH_HEIGHT,
              transform: 'translateX(-50%)',
              background: DEVICE_COLORS.bezel,
              borderRadius: '0 0 8px 8px',
            }}
          />
        </div>
      </div>
      <div
        style={{
          width: width * (1 + 2 * BASE_OVERHANG),
          marginLeft: -width * BASE_OVERHANG,
          height: width * BASE_HEIGHT,
          background: `linear-gradient(180deg, ${DEVICE_COLORS.baseTop}, ${DEVICE_COLORS.baseBottom})`,
          borderRadius: '0 0 14% 14% / 0 0 100% 100%',
        }}
      />
    </div>
  );
};

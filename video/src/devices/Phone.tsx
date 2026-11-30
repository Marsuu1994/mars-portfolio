import type {ReactNode} from 'react';
import {DEVICE_COLORS, PHONE_SCREEN} from '../constants';

interface PhoneProps {
  /** The phone's width in the composition, in pixels. */
  width: number;
  /** The screen's content, drawn at PHONE_SCREEN's size. */
  children: ReactNode;
}

const BEZEL = 0.034;
const ISLAND_WIDTH = 0.3;
const ISLAND_HEIGHT = 0.036;

/** A phone like an iPhone, with a Dynamic Island (frame A in the mockup; spike Q7). */
export const Phone = ({width, children}: PhoneProps) => {
  const bezel = width * BEZEL;
  const screenWidth = width - 2 * bezel;
  const scale = screenWidth / PHONE_SCREEN.width;
  const screenHeight = PHONE_SCREEN.height * scale;
  return (
    <div
      style={{
        width,
        padding: bezel,
        background: DEVICE_COLORS.bezel,
        borderRadius: width * 0.15,
        boxShadow: `0 0 0 1px ${DEVICE_COLORS.bezelEdge} inset, 0 30px 50px -28px rgba(0, 0, 0, 0.7)`,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: screenWidth,
          height: screenHeight,
          overflow: 'hidden',
          borderRadius: screenWidth * 0.12,
        }}
      >
        <div style={{transform: `scale(${scale})`, transformOrigin: '0 0'}}>
          {children}
        </div>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: screenHeight * 0.015,
            width: screenWidth * ISLAND_WIDTH,
            height: screenHeight * ISLAND_HEIGHT,
            transform: 'translateX(-50%)',
            background: DEVICE_COLORS.bezel,
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
};

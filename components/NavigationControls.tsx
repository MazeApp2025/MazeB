import React from 'react';

type Direction = 'up' | 'down' | 'left' | 'right';

interface NavigationControlsProps {
    onMove: (direction: Direction) => void;
}

const ArrowIcon: React.FC<{ direction: Direction }> = ({ direction }) => {
    const rotation: { [key in Direction]: string } = {
        up: '-rotate-90',
        down: 'rotate-90',
        left: 'rotate-180',
        right: 'rotate-0',
    };
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className={`w-8 h-8 transform ${rotation[direction]}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
    )
};

const NavigationControls: React.FC<NavigationControlsProps> = ({ onMove }) => {
    return (
        <div
            className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-48 h-32 grid grid-cols-3 grid-rows-2 gap-1"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
        >
            <button onClick={() => onMove('up')} className="col-start-2 row-start-1 flex items-center justify-center rounded-lg btn-glow secondary">
                <ArrowIcon direction="up" />
            </button>
            <button onClick={() => onMove('left')} className="col-start-1 row-start-2 flex items-center justify-center rounded-lg btn-glow secondary">
                 <ArrowIcon direction="left" />
            </button>
            <button onClick={() => onMove('down')} className="col-start-2 row-start-2 flex items-center justify-center rounded-lg btn-glow secondary">
                <ArrowIcon direction="down" />
            </button>
            <button onClick={() => onMove('right')} className="col-start-3 row-start-2 flex items-center justify-center rounded-lg btn-glow secondary">
                <ArrowIcon direction="right" />
            </button>
        </div>
    );
};

export default NavigationControls;
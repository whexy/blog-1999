"use client";

import { useSpring, animated } from "@react-spring/web";

const trans = (x, y, s) =>
  `perspective(1000px) rotateX(${x}deg) rotateY(${y}deg) scale(${s})`;

/** Tilts its children toward the mouse; a higher hardness tilts less. */
const Depth3D = ({
  children,
  hardness = 20,
}: {
  children: React.ReactNode;
  hardness?: number;
}) => {
  const calc = (x: number, y: number, rect: DOMRect) => [
    -(y - rect.top - rect.height / 2) / hardness,
    (x - rect.left - rect.width / 2) / (hardness * 2),
    0.96,
  ];

  const [props, api] = useSpring(() => ({
    xys: [0, 0, 1],
  }));

  return (
    <animated.div
      style={{ transform: props.xys.to(trans) }}
      onMouseMove={({ currentTarget, clientX: x, clientY: y }) =>
        api.start({
          xys: calc(x, y, currentTarget.getBoundingClientRect()),
        })
      }
      onMouseLeave={() => api.start({ xys: [0, 0, 1] })}>
      {children}
    </animated.div>
  );
};

export default Depth3D;

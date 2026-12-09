import { useEffect, useRef } from "react";
import { ParticleField, type SceneBuilder } from "./engine";

type Props = {
  build: SceneBuilder;
  /** Change this to force a rebuild (e.g. when layout inputs change). */
  buildKey?: string | number;
  className?: string;
  /** Element id or ref target that should receive pointer events. Defaults to the canvas' parent. */
  targetRef?: React.RefObject<HTMLElement | null>;
  idleDrift?: boolean;
  "aria-hidden"?: boolean;
};

/** Canvas wrapper for ParticleField. The canvas is decorative; pointer events pass through it. */
export function ParticleCanvas({ build, buildKey, className, targetRef, idleDrift }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const field = useRef<ParticleField | null>(null);
  const buildRef = useRef(build);
  buildRef.current = build;

  useEffect(() => {
    if (!ref.current) return;
    const f = new ParticleField(ref.current, (w, h) => buildRef.current(w, h), { target: targetRef?.current ?? undefined, idleDrift });
    field.current = f;
    return () => f.destroy();
  }, [targetRef, idleDrift]);

  useEffect(() => {
    field.current?.rebuild();
  }, [buildKey]);

  return <canvas ref={ref} className={className} aria-hidden style={{ pointerEvents: "none" }} />;
}

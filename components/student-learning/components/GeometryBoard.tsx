import { useEffect, useId, useRef } from 'react';
import JXG from 'jsxgraph';
import 'jsxgraph/distrib/jsxgraph.css';

export default function GeometryBoard({ step, parameter }: { step: number; parameter: number }) {
  const id = `geometry-${useId().replace(/:/g, '')}`;
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = host.current; if (!node) return;
    const second = step >= 2;
    const width = second ? 5 : 4, height = second ? parameter : 3;
    const extent = Math.max(width, height);
    // JSXGraph supports enabled/pinch; its distributed ZoomOptions omits these two keys.
    const zoomOptions = { enabled: false, wheel: false, pinch: false };
    const board = JXG.JSXGraph.initBoard(node.id, {
      boundingbox: [-1.6, height + extent * .18 + .7, width + 2, -extent * .16 - .6],
      axis: false, showCopyright: false, showNavigation: false, keepaspectratio: true,
      pan: { enabled: false }, zoom: zoomOptions,
      resize: { enabled: false, throttle: 100 }, showInfobox: false,
      defaultAxes: { x: { visible: false }, y: { visible: false } },
    });
    const pointStyle = { fixed: true, size: 3, strokeWidth: 0, fillColor: '#6b97d3', highlight: false, label: { fontSize: 14, strokeColor: '#7083a0', offset: [-15, -15] as [number, number] } };
    const a = board.create('point', [0, 0], { ...pointStyle, name: 'A' });
    const b = board.create('point', [width, 0], { ...pointStyle, name: second ? 'C' : 'B' });
    const c = board.create('point', [width, height], { ...pointStyle, name: second ? 'C′' : 'C' });
    board.create('polygon', [a, b, c], {
      fillColor: second ? '#b8a2ee' : '#94bff5', fillOpacity: .13, highlight: false,
      borders: { strokeColor: '#87a9da', strokeWidth: 2, highlight: false },
      vertices: { visible: false },
    });
    board.create('segment', [a, c], { strokeColor: second ? '#8e70e9' : '#4286ec', strokeWidth: 4, highlight: false });
    board.create('angle', [a, b, c], { radius: extent * .07, orthoType: 'square', type: 'sector', fillColor: '#83a3ce', fillOpacity: .1, strokeColor: '#8ea6c5', strokeWidth: 1, withLabel: false, highlight: false });
    const textStyle = { fixed: true, highlight: false, fontSize: 17, strokeColor: '#67809f', anchorX: 'middle' as const, parse: false };
    board.create('text', [width / 2, -extent * .10 - .1, second ? '底面对角线 5' : '宽 4'], textStyle);
    board.create('text', [width + extent * .17 + .1, height / 2, second ? `高 ${height}` : '长 3'], { ...textStyle, fontSize: 15 });
    const diagonal = Math.sqrt(width * width + height * height);
    board.create('text', [width / 2 - extent * .08, height / 2 + extent * .11, second ? step >= 3 ? `d = ${Number.isInteger(diagonal) ? diagonal : diagonal.toFixed(2)}` : '体对角线 d' : '斜边 5'], { ...textStyle, strokeColor: second ? '#8e70e9' : '#4286ec' });
    const resize = () => { if (node.clientWidth && node.clientHeight) board.resizeContainer(node.clientWidth, node.clientHeight, false); };
    const observer = new ResizeObserver(resize); observer.observe(node); resize();
    return () => { observer.disconnect(); JXG.JSXGraph.freeBoard(board); };
  }, [step, parameter]);
  return <div className="sp-board-wrap" style={{ width: '100%', height: '100%', position: 'relative', background: 'radial-gradient(ellipse at center,#fff,#f2f6fc)' }}>
    <div ref={host} id={id} className="jxgbox" style={{ position: 'absolute', inset: '6% 5% 12%', width: '90%', height: '82%', border: 'none', borderRadius: 0, background: 'transparent', touchAction: 'pan-y' }}/>
    <span style={{ position: 'absolute', left: 20, bottom: 20, borderRadius: 30, padding: '7px 11px', background: '#ffffffd9', border: '1px solid #e4eaf4', color: '#7b87a1', fontSize: 11 }}>JSXGraph 平面验证 · {step >= 2 ? '5² + h² = d²' : '3² + 4² = 5²'}</span>
  </div>;
}

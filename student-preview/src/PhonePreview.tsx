import { ArrowUpRight, BookOpen, Layers3, Smartphone } from 'lucide-react';
import './phone-preview.css';
export default function PhonePreview() {
  return <div className="phone-preview"><div className="phone-preview-copy"><div className="phone-preview-tag"><Smartphone size={15}/>手机 App · 交互原型</div><h1>知了<span>把知识，<br/>变成看得见的理解。</span></h1><p>八门学科，走进同一个 3D 学习空间。<br/>转一转、试一试，再听老师讲明白。</p><div className="phone-preview-features"><span><Layers3 size={16}/>八科真实 3D 场景</span><span><BookOpen size={16}/>分步讲解与巩固练习</span></div><a href="?view=app" target="_blank" rel="noreferrer">打开独立学习界面<ArrowUpRight size={15}/></a><small>OpenMAIC 二次开发 · 精选样题预览<br/>手机打开此链接，将直接进入全屏学习界面。</small></div><div className="phone-device"><div className="phone-device-status"><span>9:41</span><div className="phone-island"/><span>▰ ▰</span></div><iframe title="知了手机App预览" src="?view=app" allow="fullscreen"/><div className="phone-home-line"/></div></div>;
}

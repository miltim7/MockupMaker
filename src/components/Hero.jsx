import React from 'react';
import { Icon } from './Icons';

export const Hero = () => {
  return (
    <div className="hero-section">
      <div className="hero-badge">✨ Portfolio Studio v1.0</div>
      <h1 className="hero-title">
        Упакуй свой проект в <br />
        <span className="text-gradient">премиальный кейс</span>
      </h1>
      <p className="hero-subtitle">
        Забудь про Photoshop. Создавай профессиональные мокапы сайтов в 4K, 
        Split-скроллы и каскадные презентации за 30 секунд прямо в браузере.
      </p>
      
      <div className="hero-features">
        <div className="feature-item">
          <div className="f-icon"><Icon.Magic /></div>
          <span>Авто-подбор цветов</span>
        </div>
        <div className="feature-item">
          <div className="f-icon"><Icon.Download /></div>
          <span>Скачивание в 4K</span>
        </div>
        <div className="feature-item">
          <div className="f-icon"><Icon.Layers /></div>
          <span>3 Режима сборки</span>
        </div>
      </div>
    </div>
  );
};
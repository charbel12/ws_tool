import React from 'react';

const Card = ({ title, icon: Icon, children, className = '' }) => (
  <div className={`panel-card ${className}`}>
    <div className="panel-card-header">
      {Icon && <Icon size={16} />}
      <span>{title}</span>
    </div>
    <div className="panel-card-body">
      {children}
    </div>
  </div>
);

export default Card;

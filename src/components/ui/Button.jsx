import React from 'react';

const Button = ({ onClick, variant = 'secondary', children, className = '', style = {} }) => {
    let baseClass = "px-3 py-2 rounded text-sm font-medium transition-colors flex items-center justify-center gap-2 ";
    if (variant === 'primary') baseClass += "bg-indigo-600 hover:bg-indigo-700 text-white";
    else if (variant === 'danger') baseClass += "bg-red-900/50 text-red-400 hover:bg-red-900/70 border border-red-900";
    else if (variant === 'success') baseClass += "bg-emerald-900/50 text-emerald-400 hover:bg-emerald-900/70 border border-emerald-900";
    else baseClass += "bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 border border-[#3f3f46]";

    return (
        <button onClick={onClick} className={`${baseClass} ${className}`} style={style}>
            {children}
        </button>
    );
};

export default Button;

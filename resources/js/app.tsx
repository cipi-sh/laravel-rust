import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';

void createInertiaApp({
    title: (title) => (title ? `${title} · Cipi Blog` : 'Cipi Blog'),
    serverHead: true,
    progress: {
        color: '#737373',
    },
});

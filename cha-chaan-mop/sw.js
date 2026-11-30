// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-54ba026c3582.js');self.addEventListener('install',()=>self.skipWaiting());
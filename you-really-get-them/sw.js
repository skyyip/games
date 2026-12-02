// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3c995f0dd1a1.js');self.addEventListener('install',()=>self.skipWaiting());
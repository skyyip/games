// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5655f446dac5.js');self.addEventListener('install',()=>self.skipWaiting());
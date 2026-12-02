// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0a5f32fce321.js');self.addEventListener('install',()=>self.skipWaiting());
// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-28a6badf7d1f.js');self.addEventListener('install',()=>self.skipWaiting());
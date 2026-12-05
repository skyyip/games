// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1d448080b115.js');self.addEventListener('install',()=>self.skipWaiting());
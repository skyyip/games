// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-83cab3724f29.js');self.addEventListener('install',()=>self.skipWaiting());
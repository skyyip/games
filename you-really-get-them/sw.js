// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-09997aa1563f.js');self.addEventListener('install',()=>self.skipWaiting());
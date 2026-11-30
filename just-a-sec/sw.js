// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-ba59fe8dbd3d.js');self.addEventListener('install',()=>self.skipWaiting());
// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-231c2d248341.js');self.addEventListener('install',()=>self.skipWaiting());
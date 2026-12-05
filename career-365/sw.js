// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-78255a6f630c.js');self.addEventListener('install',()=>self.skipWaiting());
// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2ab0d22d784b.js');self.addEventListener('install',()=>self.skipWaiting());
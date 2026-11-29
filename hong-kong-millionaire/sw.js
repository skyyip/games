// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-46c16ee3f929.js');self.addEventListener('install',()=>self.skipWaiting());
// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1b412e739874.js');self.addEventListener('install',()=>self.skipWaiting());
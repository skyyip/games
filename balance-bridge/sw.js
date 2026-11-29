// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-82934ee6fc43.js');self.addEventListener('install',()=>self.skipWaiting());
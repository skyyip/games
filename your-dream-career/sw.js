// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0a8024053312.js');self.addEventListener('install',()=>self.skipWaiting());
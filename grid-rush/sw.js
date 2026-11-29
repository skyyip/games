// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-62be3c6fd0c8.js');self.addEventListener('install',()=>self.skipWaiting());
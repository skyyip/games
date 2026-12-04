// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7f6e59b921b3.js');self.addEventListener('install',()=>self.skipWaiting());
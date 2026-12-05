// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-366ecd317e02.js');self.addEventListener('install',()=>self.skipWaiting());
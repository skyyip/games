// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-132157fa4cd9.js');self.addEventListener('install',()=>self.skipWaiting());
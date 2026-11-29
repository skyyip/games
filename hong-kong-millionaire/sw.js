// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b4bd7ead9a74.js');self.addEventListener('install',()=>self.skipWaiting());
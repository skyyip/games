// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6dcd4e64dfd9.js');self.addEventListener('install',()=>self.skipWaiting());
// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2eb498a14e50.js');self.addEventListener('install',()=>self.skipWaiting());
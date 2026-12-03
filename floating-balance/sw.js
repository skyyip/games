// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-6b895c2b5bd6.js');self.addEventListener('install',()=>self.skipWaiting());
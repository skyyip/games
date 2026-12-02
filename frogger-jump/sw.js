// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2856c67f3e6b.js');self.addEventListener('install',()=>self.skipWaiting());
// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-99c8bbb423a2.js');self.addEventListener('install',()=>self.skipWaiting());
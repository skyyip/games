// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4bae13ced504.js');self.addEventListener('install',()=>self.skipWaiting());
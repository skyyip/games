// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-41a60090d6ba.js');self.addEventListener('install',()=>self.skipWaiting());
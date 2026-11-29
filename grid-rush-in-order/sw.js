// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-75426540f8f9.js');self.addEventListener('install',()=>self.skipWaiting());
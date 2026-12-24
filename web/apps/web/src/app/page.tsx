"use client";

import { redirect } from "next/navigation";

export default function Home() {
    return redirect("/floffah/catena");

    // return (
    //     <div className="flex flex-1 items-center justify-center">
    //         <SignInButton>
    //             <Button>Sign in</Button>
    //         </SignInButton>
    //     </div>
    // );
}

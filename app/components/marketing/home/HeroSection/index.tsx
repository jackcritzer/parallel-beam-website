import Link from "next/link";
import ImageSection from "../HeroImageSection/ImageSection";

const HeroSection = () => {
    return (
        <div className="flex justify-center mx-auto">

            {/* bg-[url('/images/herosection/HeroBackground2.png')] bg-[length:100%_auto]  bg-center bg-no-repeat */}

            <div className='flex flex-col flex-1 max-w-7xl items-center'>
                <div className=' lg:block flex-1'>
                    <ImageSection />
                    {/* <Image src="/images/banner/banner.svg" alt="hero-image" width={800} height={642} /> */}
                </div>
            </div>
        </div>
    )
}

export default HeroSection;
